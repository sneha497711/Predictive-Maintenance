import os
import pandas as pd
import numpy as np

def generate_telemetry_dataset(output_path, num_rows=5000):
    np.random.seed(42)
    
    # Machine IDs
    machines = ['M101', 'M102', 'M103', 'M104', 'M105']
    machine_ids = np.random.choice(machines, size=num_rows)
    
    # Standard base features (normally distributed with some fluctuations)
    temperature = np.random.normal(loc=65.0, scale=9.0, size=num_rows)
    vibration = np.random.normal(loc=3.2, scale=1.0, size=num_rows)
    pressure = np.random.normal(loc=12.0, scale=1.8, size=num_rows)
    running_hours = np.random.uniform(low=100.0, high=3000.0, size=num_rows)
    current = np.random.normal(loc=8.5, scale=2.2, size=num_rows)
    humidity = np.random.normal(loc=45.0, scale=6.0, size=num_rows)
    
    # Initialize labels list
    labels = []
    
    # Rule-based generation for classes: Healthy, Warning, Failure (with minor random noise)
    for i in range(num_rows):
        temp = temperature[i]
        vib = vibration[i]
        pres = pressure[i]
        hours = running_hours[i]
        curr = current[i]
        hum = humidity[i]
        
        # Check for failure triggers (lower thresholds to create more failure class samples)
        is_failure = (
            temp > 83.0 or 
            vib > 5.0 or 
            pres > 15.0 or 
            curr > 12.8 or 
            (hours > 2600 and temp > 76.0) or
            (vib > 4.2 and pres > 13.8)
        )
        
        # Check for warning triggers
        is_warning = (
            temp > 74.0 or 
            vib > 4.0 or 
            pres > 13.4 or 
            curr > 10.5 or 
            hours > 1800.0 or 
            hum > 53.0
        )
        
        # Determine base label
        if is_failure:
            label = 'Failure'
        elif is_warning:
            label = 'Warning'
        else:
            label = 'Healthy'
            
        # Add a tiny bit of random noise (1.5% chance to swap label)
        if np.random.random() < 0.015:
            label = np.random.choice(['Healthy', 'Warning', 'Failure'])
            
        labels.append(label)
        
    # Assemble DataFrame
    df = pd.DataFrame({
        'Machine_ID': machine_ids,
        'Temperature': np.round(temperature, 2),
        'Vibration': np.round(vibration, 2),
        'Pressure': np.round(pressure, 2),
        'Running_Hours': np.round(running_hours, 1),
        'Current': np.round(current, 2),
        'Humidity': np.round(humidity, 2),
        'Health_Label': labels
    })
    
    # Ensure directory exists and export
    os.makedirs(os.path.dirname(output_path), exist_ok=True)
    df.to_csv(output_path, index=False)
    print(f"Successfully generated {num_rows} telemetry rows at: {output_path}")
    print(df['Health_Label'].value_counts())

if __name__ == '__main__':
    dataset_path = os.path.join(os.path.dirname(__file__), 'machine_telemetry.csv')
    generate_telemetry_dataset(dataset_path, 5000)
