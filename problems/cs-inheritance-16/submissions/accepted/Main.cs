using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    abstract class Vehicle {
        public string Plate;

        public Vehicle(string plate) {
            Plate = plate;
        }

        public abstract int Fee(int hours);
    }

    class Car : Vehicle {
        public Car(string plate) : base(plate) {}
        public override int Fee(int hours) { return 30 * (hours - 1); }
    }

    class Motorcycle : Vehicle {
        public Motorcycle(string plate) : base(plate) {}
        public override int Fee(int hours) { return Math.Min(100, 10 * hours); }
    }

    class Truck : Vehicle {
        public Truck(string plate) : base(plate) {}
        public override int Fee(int hours) { return Math.Max(100, 50 * hours); }
    }

    class ElectricCar : Car {
        public ElectricCar(string plate) : base(plate) {}
        public override int Fee(int hours) { return base.Fee(hours) / 2; }
    }

    static string[] T;
    static int K;

    static string Next() {
        return T[K++];
    }

    static int NextInt() {
        return int.Parse(T[K++]);
    }

    static long NextLong() {
        return long.Parse(T[K++]);
    }

    static void Main()
    {
        T = Console.In.ReadToEnd().Split((char[])null, StringSplitOptions.RemoveEmptyEntries);
        K = 0;
        int n = NextInt();
        long total = 0;
        int best = -1;
        string bestPlate = "";
        for (int i = 0; i < n; i++) {
            string kind = Next(), plate = Next();
            int hours = NextInt();
            Vehicle v;
            if (kind == "car") v = new Car(plate);
            else if (kind == "motorcycle") v = new Motorcycle(plate);
            else if (kind == "truck") v = new Truck(plate);
            else v = new ElectricCar(plate);
            int fee = v.Fee(hours);
            Console.WriteLine(v.Plate + " " + fee);
            total += fee;
            if (fee > best) {
                best = fee;
                bestPlate = v.Plate;
            }
        }
        Console.WriteLine("total " + total);
        Console.WriteLine("max " + bestPlate);
    }
}
