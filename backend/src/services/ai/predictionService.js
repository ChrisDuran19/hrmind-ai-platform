import * as tf from '@tensorflow/tfjs-node';
import { logger } from '../../utils/logger.js';

export class PredictionService {
  constructor() {
    this.turnoverModel = null;
    this.burnoutModel = null;
  }

  /**
   * Carga modelos pre-entrenados
   */
  async loadModels() {
    try {
      this.turnoverModel = await tf.loadLayersModel('file://./ai-models/trained-models/turnover_model.json');
      this.burnoutModel = await tf.loadLayersModel('file://./ai-models/trained-models/burnout_model.json');
      logger.info('✅ Modelos ML cargados exitosamente');
    } catch (error) {
      logger.error('Error cargando modelos:', error);
    }
  }

  /**
   * Predice riesgo de rotación de empleado
   */
  async predictTurnoverRisk(employeeData) {
    const features = this.preprocessEmployeeData(employeeData);
    const tensor = tf.tensor2d([features]);
    const prediction = this.turnoverModel.predict(tensor);
    const riskScore = (await prediction.data())[0];

    return {
      riskScore: riskScore * 100,
      riskLevel: this.getRiskLevel(riskScore),
      recommendations: this.getTurnoverRecommendations(riskScore, employeeData)
    };
  }

  /**
   * Predice riesgo de burnout
   */
  async predictBurnoutRisk(metrics) {
    const features = [
      metrics.workload_score,
      metrics.stress_level,
      metrics.work_hours_per_week,
      metrics.job_satisfaction,
      metrics.work_life_balance,
      metrics.support_from_manager,
      metrics.months_in_position
    ];

    const tensor = tf.tensor2d([features]);
    const prediction = this.burnoutModel.predict(tensor);
    const riskScore = (await prediction.data())[0];

    return {
      riskScore: riskScore * 100,
      riskLevel: this.getRiskLevel(riskScore),
      criticalFactors: this.identifyCriticalFactors(features),
      interventions: this.getInterventionPlan(riskScore)
    };
  }

  preprocessEmployeeData(data) {
    return [
      data.tenure_months / 120,
      data.age / 70,
      data.salary / 150000,
      data.satisfaction_score / 10,
      data.performance_score / 5,
      data.projects_count / 20,
      data.overtime_hours / 40,
      data.training_hours / 100
    ];
  }

  getRiskLevel(score) {
    if (score > 0.7) return 'ALTO';
    if (score > 0.4) return 'MEDIO';
    return 'BAJO';
  }

  getTurnoverRecommendations(score, data) {
    const recommendations = [];
    
    if (score > 0.6) {
      recommendations.push('Realizar entrevista de retención inmediata');
      recommendations.push('Revisar compensación y beneficios');
      recommendations.push('Evaluar carga de trabajo y balance');
    }
    
    if (data.satisfaction_score < 6) {
      recommendations.push('Plan de desarrollo profesional');
    }
    
    return recommendations;
  }

  identifyCriticalFactors(features) {
    const factors = [
      'Carga de trabajo',
      'Nivel de estrés',
      'Horas laborales',
      'Satisfacción laboral',
      'Balance vida-trabajo',
      'Soporte gerencial',
      'Tiempo en posición'
    ];

    return features
      .map((value, idx) => ({ factor: factors[idx], value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 3);
  }

  getInterventionPlan(score) {
    if (score > 0.7) {
      return [
        'Reducción inmediata de carga laboral',
        'Sesiones con psicólogo organizacional',
        'Evaluar reubicación o rotación de puesto',
        'Licencia médica si es necesario'
      ];
    }
    
    if (score > 0.4) {
      return [
        'Monitoreo semanal de métricas',
        'Sesiones de coaching',
        'Flexibilidad horaria',
        'Actividades de bienestar'
      ];
    }
    
    return ['Mantenimiento preventivo', 'Check-ins mensuales'];
  }
}

export default new PredictionService();
