
import { Component } from '@angular/core';
import { ChartOptions, ChartType } from 'chart.js';

@Component({
  selector: 'app-dashboard',
  standalone: false,
  
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent {
  chartOptions: ChartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top'
      }
    }
  };

  // Bar chart config
  barChartType: ChartType = 'bar';
  barChartLabels: string[] = ['January', 'February', 'March', 'April'];
  barChartData = {
    labels: this.barChartLabels,
    datasets: [
      { label: 'Sales', data: [65, 59, 80, 81], backgroundColor: '#4e73df' }
    ]
  };

  // Pie chart config
  pieChartType: ChartType = 'pie';
  pieChartLabels: string[] = ['Electronics', 'Food', 'Clothing'];
  pieChartData = {
    labels: this.pieChartLabels,
    datasets: [
      {
        data: [300, 500, 100],
        backgroundColor: ['#36a2eb', '#ffcd56', '#ff6384']
      }
    ]
  };
}
