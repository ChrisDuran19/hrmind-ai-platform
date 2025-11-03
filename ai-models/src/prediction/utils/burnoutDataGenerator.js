import { logger } from '../../../../backend/src/utils/logger.js';

export class BurnoutDataGenerator {
  constructor(config) {
    this.config = config;
    this.featureNames = config.inputFeatures;
  }

  /**
   * Generar dataset sintético realista
   */
  async generateDataset(samples) {
    logger.info(`📊 Generating ${samples} synthetic samples...`);

    const features = [];
    const labels = [];
    const rawScores = [];
    const metadata = {
      distribution: {
        no_burnout: 0,
        low_risk: 0,
        medium_risk: 0,
        high_risk: 0,
        critical_risk: 0
      },
      statistics: {
        avgBurnoutScore: 0,
        minBurnoutScore: 1,
        maxBurnoutScore: 0
      }
    };

    for (let i = 0; i < samples; i++) {
      const sample = this.generateSample();
      features.push(sample.features);
      labels.push(sample.label);
      rawScores.push(sample.burnoutScore);
      
      const riskLevel = sample.label.indexOf(1);
      metadata.distribution[this.config.outputLabels[riskLevel]]++;
      
      // Actualizar estadísticas
      metadata.statistics.avgBurnoutScore += sample.burnoutScore;
      metadata.statistics.minBurnoutScore = Math.min(metadata.statistics.minBurnoutScore, sample.burnoutScore);
      metadata.statistics.maxBurnoutScore = Math.max(metadata.statistics.maxBurnoutScore, sample.burnoutScore);
    }

    metadata.statistics.avgBurnoutScore /= samples;

    logger.info('✅ Dataset generated successfully');
    logger.info('📊 Distribution:', metadata.distribution);
    logger.info(`📊 Average Burnout Score: ${metadata.statistics.avgBurnoutScore.toFixed(3)}`);

    return { features, labels, rawScores, metadata };
  }

  /**
   * Generar una muestra individual
   */
  generateSample() {
    // Generar perfil base con correlaciones realistas
    const profile = this.generateEmployeeProfile();
    
    // Calcular score de burnout basado en múltiples factores
    const burnoutScore = this.calculateBurnoutScore(profile);
    
    // Convertir a características normalizadas
    const features = this.profileToFeatures(profile);
    
    // Convertir score a etiqueta one-hot
    const label = this.scoreToLabel(burnoutScore);

    return { features, label, burnoutScore, profile };
  }

  /**
   * Generar perfil de empleado realista con correlaciones
   */
  generateEmployeeProfile() {
    // Generar factores base con distribuciones realistas
    const baseStress = this.generateSkewedRandom(0.4, 0.3); // Media más alta
    const workloadBase = this.generateSkewedRandom(0.5, 0.25);
    const tenureYears = this.generateTenure();
    
    // Generar factores correlacionados
    const profile = {
      // Factores de riesgo (correlacionados positivamente con burnout)
      workload_score: this.addNoise(workloadBase, 0.1),
      stress_level: this.addNoise(baseStress * 0.7 + workloadBase * 0.3, 0.15),
      work_hours_weekly: this.normalizeHours(this.generateWorkHours(workloadBase)),
      overtime_frequency: this.addNoise(workloadBase * 0.8 + baseStress * 0.2, 0.15),
      physical_symptoms: this.addNoise(baseStress * 0.6 + workloadBase * 0.2, 0.15),
      
      // Factores protectores (correlacionados negativamente con burnout)
      job_satisfaction: this.addNoise(1 - (baseStress * 0.5 + workloadBase * 0.3), 0.2),
      work_life_balance: this.addNoise(1 - workloadBase * 0.6 - baseStress * 0.2, 0.15),
      sleep_quality: this.addNoise(1 - baseStress * 0.7 - workloadBase * 0.1, 0.2),
      vacation_days_used: this.addNoise((1 - workloadBase) * 0.7 + Math.random() * 0.3, 0.15),
      
      // Factores de soporte (independientes pero influenciados)
      manager_support: this.generateSupportScore(baseStress),
      team_support: this.generateSupportScore(baseStress),
      recognition: this.addNoise(Math.random() * (1 - baseStress * 0.3), 0.15),
      
      // Factores de autonomía y crecimiento
      job_autonomy: this.generateAutonomyScore(tenureYears),
      growth_opportunities: this.generateGrowthScore(tenureYears),
      
      // Tenure normalizado
      tenure_years: this.normalizeTenure(tenureYears)
    };

    return profile;
  }

  /**
   * Calcular score de burnout con modelo ponderado
   */
  calculateBurnoutScore(profile) {
    // Pesos calibrados basados en investigación de burnout
    const weights = {
      // Factores de riesgo principales (40%)
      workload_score: 0.15,
      stress_level: 0.15,
      overtime_frequency: 0.10,
      
      // Factores de satisfacción (30%)
      job_satisfaction: -0.15,
      work_life_balance: -0.10,
      recognition: -0.05,
      
      // Factores de soporte (15%)
      manager_support: -0.08,
      team_support: -0.07,
      
      // Factores de salud (10%)
      sleep_quality: -0.06,
      physical_symptoms: 0.04,
      
      // Factores de autonomía (5%)
      job_autonomy: -0.03,
      growth_opportunities: -0.02,
      
      // Factores menores
      work_hours_weekly: 0.05,
      vacation_days_used: -0.03,
      tenure_years: 0.02
    };

    let score = 0.35; // Base score (neutral)

    for (const [feature, value] of Object.entries(profile)) {
      if (weights[feature]) {
        score += value * weights[feature];
      }
    }

    // Aplicar función no-lineal para casos extremos
    if (score > 0.7) {
      score = 0.7 + (score - 0.7) * 1.5; // Amplificar alto riesgo
    }

    // Agregar variabilidad individual
    score += (Math.random() - 0.5) * 0.1;

    // Normalizar entre 0 y 1
    return Math.max(0, Math.min(1, score));
  }

  /**
   * Convertir perfil a array de características
   */
  profileToFeatures(profile) {
    return this.featureNames.map(name => {
      const value = profile[name];
      if (value === undefined) {
        logger.warn(`Missing feature: ${name}`);
        return 0;
      }
      return value;
    });
  }

  /**
   * Convertir score a etiqueta one-hot
   */
  scoreToLabel(score) {
    const label = new Array(this.config.outputLabels.length).fill(0);
    
    if (score < 0.3) {
      label[0] = 1; // no_burnout
    } else if (score < 0.5) {
      label[1] = 1; // low_risk
    } else if (score < 0.7) {
      label[2] = 1; // medium_risk
    } else if (score < 0.85) {
      label[3] = 1; // high_risk
    } else {
      label[4] = 1; // critical_risk
    }

    return label;
  }

  /**
   * Generar random con sesgo (skewed distribution)
   */
  generateSkewedRandom(mean = 0.5, stdDev = 0.2) {
    // Box-Muller transform para distribución normal
    const u1 = Math.random();
    const u2 = Math.random();
    const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
    
    const value = mean + z * stdDev;
    return Math.max(0, Math.min(1, value));
  }

  /**
   * Generar años de tenure con distribución realista
   */
  generateTenure() {
    // Distribución exponencial modificada (más personas con menos años)
    const lambda = 0.15;
    const years = -Math.log(1 - Math.random()) / lambda;
    return Math.min(30, years); // Cap a 30 años
  }

  /**
   * Generar horas de trabajo semanales
   */
  generateWorkHours(workloadBase) {
    const baseHours = 40;
    const variability = 15;
    const hours = baseHours + (workloadBase * variability) + (Math.random() - 0.5) * 10;
    return Math.max(35, Math.min(80, hours));
  }

  /**
   * Generar score de soporte (manager/team)
   */
  generateSupportScore(baseStress) {
    // El soporte tiende a ser menor cuando hay más estrés
    const baseSupportLevel = Math.random();
    const stressInfluence = baseStress * 0.3;
    return this.addNoise(baseSupportLevel * (1 - stressInfluence), 0.15);
  }

  /**
   * Generar score de autonomía basado en tenure
   */
  generateAutonomyScore(tenureYears) {
    // Mayor autonomía con más años de experiencia
    const baseAutonomy = Math.min(tenureYears / 10, 1) * 0.6 + Math.random() * 0.4;
    return this.addNoise(baseAutonomy, 0.1);
  }

  /**
   * Generar score de oportunidades de crecimiento
   */
  generateGrowthScore(tenureYears) {
    // Oportunidades pueden disminuir con mucho tenure
    let baseGrowth;
    if (tenureYears < 3) {
      baseGrowth = 0.7 + Math.random() * 0.3; // Alto para nuevos
    } else if (tenureYears < 10) {
      baseGrowth = 0.5 + Math.random() * 0.4; // Medio
    } else {
      baseGrowth = 0.3 + Math.random() * 0.5; // Más variable
    }
    return this.addNoise(baseGrowth, 0.15);
  }

  /**
   * Normalizar horas de trabajo (0-1)
   */
  normalizeHours(hours) {
    const minHours = 35;
    const maxHours = 80;
    return (hours - minHours) / (maxHours - minHours);
  }

  /**
   * Normalizar años de tenure (0-1)
   */
  normalizeTenure(years) {
    const maxYears = 30;
    return years / maxYears;
  }

  /**
   * Agregar ruido gaussiano
   */
  addNoise(value, variance) {
    const noise = (Math.random() - 0.5) * variance * 2;
    return Math.max(0, Math.min(1, value + noise));
  }

  /**
   * Generar batch de datos para entrenamiento incremental
   */
  async generateBatch(batchSize) {
    const batch = {
      features: [],
      labels: []
    };

    for (let i = 0; i < batchSize; i++) {
      const sample = this.generateSample();
      batch.features.push(sample.features);
      batch.labels.push(sample.label);
    }

    return batch;
  }

  /**
   * Exportar datos a CSV para análisis
   */
  async exportToCSV(samples, filepath) {
    const { features, labels, rawScores } = await this.generateDataset(samples);
    
    let csv = this.featureNames.join(',') + ',burnout_score,risk_level\n';
    
    for (let i = 0; i < samples; i++) {
      const row = features[i].join(',') + 
        ',' + rawScores[i].toFixed(4) +
        ',' + this.config.outputLabels[labels[i].indexOf(1)];
      csv += row + '\n';
    }

    const fs = await import('fs/promises');
    await fs.writeFile(filepath, csv);
    logger.info(`✅ Dataset exported to ${filepath}`);
  }
}