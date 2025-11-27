import { LightningElement, wire } from 'lwc';
import getDailyActivityMetrics from '@salesforce/apex/SalesPerformanceController.getDailyActivityMetrics';

export default class ActivityProgressRing extends LightningElement {
    dailyGoal = 20; // Easily adjustable goal
    @wire(getDailyActivityMetrics) metrics;

    get progressValue() {
        if (this.metrics.data && this.metrics.data.Total) {
            // Calculate percentage complete
            let value = (this.metrics.data.Total / this.dailyGoal) * 100;
            return value > 100 ? 100 : value; // Cap at 100%
        }
        return 0;
    }

    get ringVariant() {
        // Change color based on progress
        if (this.progressValue >= 100) {
            return 'complete'; // Green
        } else if (this.progressValue > 50) {
            return 'warning'; // Yellow/Orange
        }
        return 'base'; // Default color
    }
}