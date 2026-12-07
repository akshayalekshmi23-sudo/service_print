import csv
import random
from datetime import datetime, timedelta

def generate_demo_dataset():
    categories = {
        "Mobile Phone Repair": {
            "devices": ["Smartphone", "Tablet", "Feature Phone"],
            "problems": ["Screen Damage", "Battery Degradation", "Charging Port Failure", "Water Damage", "Motherboard Issue"]
        },
        "Laptop & Computer Repair": {
            "devices": ["Laptop", "Desktop PC", "All-in-One PC"],
            "problems": ["RAM/Storage Failure", "Overheating", "Display Artifacts", "OS Corruption", "Power Supply Failure"]
        },
        "Printer & Office Repair": {
            "devices": ["Inkjet Printer", "Laser Printer", "3D Printer", "Scanner"],
            "problems": ["Paper Jam Mechanism", "Printhead Clogging", "Toner Sensor Error", "Firmware Malfunction"]
        },
        "Small Electronics Repair": {
            "devices": ["Bluetooth Speaker", "Gaming Console", "Smartwatch", "Audio Receiver"],
            "problems": ["HDMI Port Damage", "Battery Swap", "Audio Distortion", "Bluetooth Antenna Issue"]
        }
    }
    
    delay_reasons = [
        "Part Out of Stock", "Complex Diagnosis Required", "Customer Delay in Confirmation",
        "Rework Needed After Failed Test", "Technician Capacity Limitation", "None"
    ]
    
    rows = []
    headers = [
        "Job_ID", "Date", "Service_Category", "Device_Type", "Problem_Category", "Priority",
        "Receive_Time", "Diagnosis_Start_Time", "Diagnosis_End_Time", "Repair_Start_Time", "Repair_End_Time",
        "Testing_Start_Time", "Testing_End_Time", "Delivery_Time", "Estimated_Completion_Hours",
        "Parts_Required", "Parts_Available", "Parts_Waiting_Hours", "Repair_Attempts", "Testing_Attempts",
        "Rework", "Delay", "Delay_Reason", "Final_Status"
    ]
    
    start_date = datetime(2026, 6, 1)
    
    for i in range(1, 351):
        job_id = f"DEMO-JOB-{1000 + i}"
        cat_name = random.choice(list(categories.keys()))
        dev_type = random.choice(categories[cat_name]["devices"])
        prob_cat = random.choice(categories[cat_name]["problems"])
        priority = random.choices(["Low", "Medium", "High", "Critical"], weights=[0.2, 0.5, 0.2, 0.1])[0]
        
        # Base receive time
        rec_dt = start_date + timedelta(days=random.randint(0, 80), hours=random.randint(8, 17), minutes=random.randint(0, 59))
        
        # Correlated feature logic
        parts_req = random.choices([True, False], weights=[0.6, 0.4])[0]
        parts_avail = True
        parts_wait_hours = 0.0
        
        if parts_req:
            parts_avail = random.choices([True, False], weights=[0.75, 0.25])[0]
            if not parts_avail:
                parts_wait_hours = round(random.uniform(2.0, 18.0), 1)
        
        diag_dur_min = random.randint(15, 90)
        diag_start_dt = rec_dt + timedelta(minutes=random.randint(5, 30))
        diag_end_dt = diag_start_dt + timedelta(minutes=diag_dur_min)
        
        # If parts waiting, repair start is delayed
        repair_start_dt = diag_end_dt + timedelta(hours=parts_wait_hours, minutes=random.randint(10, 45))
        
        # Rework correlation
        rework = False
        repair_attempts = 1
        testing_attempts = 1
        
        if parts_wait_hours > 6.0 or diag_dur_min > 60:
            if random.random() < 0.35:
                rework = True
                repair_attempts = random.randint(2, 3)
                testing_attempts = random.randint(2, 3)
        
        repair_dur_min = random.randint(30, 180) * repair_attempts
        repair_end_dt = repair_start_dt + timedelta(minutes=repair_dur_min)
        
        testing_dur_min = random.randint(15, 60) * testing_attempts
        testing_start_dt = repair_end_dt + timedelta(minutes=random.randint(5, 20))
        testing_end_dt = testing_start_dt + timedelta(minutes=testing_dur_min)
        
        delivery_dt = testing_end_dt + timedelta(minutes=random.randint(10, 60))
        
        est_hours = round(random.uniform(2.0, 8.0), 1)
        total_actual_hours = round((delivery_dt - rec_dt).total_seconds() / 3600.0, 1)
        
        # Delay logic
        delay = total_actual_hours > (est_hours + 1.5)
        if delay:
            if not parts_avail:
                delay_reason = "Part Out of Stock"
            elif rework:
                delay_reason = "Rework Needed After Failed Test"
            elif diag_dur_min > 60:
                delay_reason = "Complex Diagnosis Required"
            else:
                delay_reason = random.choice(delay_reasons[:-1])
        else:
            delay_reason = "None"
            
        final_status = "Completed"
        
        row = [
            job_id, rec_dt.strftime("%Y-%m-%d"), cat_name, dev_type, prob_cat, priority,
            rec_dt.isoformat(), diag_start_dt.isoformat(), diag_end_dt.isoformat(),
            repair_start_dt.isoformat(), repair_end_dt.isoformat(),
            testing_start_dt.isoformat(), testing_end_dt.isoformat(),
            delivery_dt.isoformat(), est_hours,
            "TRUE" if parts_req else "FALSE",
            "TRUE" if parts_avail else "FALSE",
            parts_wait_hours, repair_attempts, testing_attempts,
            "TRUE" if rework else "FALSE",
            "TRUE" if delay else "FALSE",
            delay_reason, final_status
        ]
        rows.append(row)
        
    with open("backend/data/demo_dataset.csv", "w", newline="", encoding="utf-8") as f:
        writer = csv.writer(f)
        writer.writerow(headers)
        writer.writerows(rows)
        
    print(f"Generated {len(rows)} synthetic demo records in backend/data/demo_dataset.csv")

if __name__ == "__main__":
    generate_demo_dataset()
