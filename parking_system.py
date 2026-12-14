# A simple parking system for a campus

# We will use variables to keep track of total spots and available spots
TOTAL_SPOTS = 50
available_spots = TOTAL_SPOTS

# A list to keep track of parked cars (using their license plate numbers)
parked_cars = []

def show_menu():
    print("\n--- Campus Parking System ---")
    print("1. Park a car")
    print("2. Remove a car")
    print("3. View available spots")
    print("4. View parked cars")
    print("5. Exit")
    print("-----------------------------")

def park_car():
    global available_spots # We use global to change the variable outside the function
    
    if available_spots > 0:
        plate_number = input("Enter the car's license plate number: ")
        
        # Check if the car is already parked
        if plate_number in parked_cars:
            print("This car is already in the parking lot!")
        else:
            parked_cars.append(plate_number)
            available_spots = available_spots - 1
            print("Car with plate " + plate_number + " parked successfully.")
    else:
        print("Sorry, the parking lot is full!")

def remove_car():
    global available_spots
    
    plate_number = input("Enter the license plate number of the car leaving: ")
    
    if plate_number in parked_cars:
        parked_cars.remove(plate_number)
        available_spots = available_spots + 1
        print("Car with plate " + plate_number + " has left. Have a safe drive!")
    else:
        print("Car not found in the parking lot.")

def view_spots():
    print("Total spots: " + str(TOTAL_SPOTS))
    print("Available spots: " + str(available_spots))

def view_parked_cars():
    # len() checks how many items are in the list
    if len(parked_cars) == 0:
        print("The parking lot is empty.")
    else:
        print("Cars currently in the parking lot:")
        # A simple loop to print each car
        for car in parked_cars:
            print("- " + car)

# This is the main loop that keeps the program running until the user chooses to exit
while True:
    show_menu()
    choice = input("Enter your choice (1-5): ")
    
    if choice == '1':
        park_car()
    elif choice == '2':
        remove_car()
    elif choice == '3':
        view_spots()
    elif choice == '4':
        view_parked_cars()
    elif choice == '5':
        print("Exiting the system. Goodbye!")
        break # This stops the while loop
    else:
        print("Invalid choice. Please enter a number between 1 and 5.")
