# **App Name**: Excel Time Tracker

## Core Features:

- Picker Input: An input field with autocompletion suggestions based on a list of values fetched from the Excel file. Allows the user to easily select a 'Picker' value from the available options.
- Time Tracking Button: A button that triggers the time tracking functionality.
- Config File Button: A button that opens a new window with a field to input the file path.
- Excel Connection: Connect to a specified Excel file to read Picker values and record time entries.
- Data Read and Append: Functionality to read existing Picker entries from the Excel sheet and append new time entries in the required format to the designated sheet.
- Picker Time Record: Record the start and end times (including date and time) for each Picker value. Store data into the excel.  If StartDate is empty, fill with current date and time. If StartDate is filled, check FinishDate. If FinishDate is empty, fill with current date and time. If FinishDate is filled, add new row and fill StartDate with current date and time.

## Style Guidelines:

- Primary color: Soft blue (#A0C4FF) to represent stability and focus, appropriate for a productivity tool.
- Background color: Light gray (#F0F0F0), providing a neutral backdrop that reduces eye strain during extended use.
- Accent color: Orange (#FFAD60) to highlight interactive elements such as the 'Time Tracker' button, drawing the user's attention.
- Font: 'Inter' sans-serif for both the picker input and general UI because its modern, neutral, and clean appearance enhances readability.
- Simple, clear icons for button labels and any status indicators, prioritizing understandability.
- A clean and straightforward layout, to minimize distraction. Prominent placement of the Picker input and 'Time Tracker' button for ease of access.
- Subtle feedback animations for button clicks and data entry to confirm user actions without being intrusive.