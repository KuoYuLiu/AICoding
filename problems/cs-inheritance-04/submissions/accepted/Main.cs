using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    class Vehicle {
        public string Brand;
        public int Wheels;

        public Vehicle(string brand, int wheels) {
            Brand = brand;
            Wheels = wheels;
        }

        public string Describe() {
            return Brand + ": " + Wheels + " wheels";
        }
    }

    class Car : Vehicle {
        public Car(string brand) : base(brand, 4) {}
    }

    class Bike : Vehicle {
        public Bike(string brand) : base(brand, 2) {}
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
        int n = NextInt(), total = 0;
        for (int i = 0; i < n; i++) {
            string kind = Next(), brand = Next();
            Vehicle v = kind == "car" ? (Vehicle)new Car(brand) : new Bike(brand);
            Console.WriteLine(v.Describe());
            total += v.Wheels;
        }
        Console.WriteLine("total " + total);
    }
}
