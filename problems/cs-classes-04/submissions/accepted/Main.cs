using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    class Circle {
        public double R;

        public Circle(double r) {
            R = r;
        }

        public double Area() {
            return Math.PI * R * R;
        }

        public double Circumference() {
            return 2 * Math.PI * R;
        }
    }

    static void Main()
    {
        Console.ReadLine();
        foreach (string t in Console.ReadLine().Split()) {
            var c = new Circle(int.Parse(t));
            Console.WriteLine(c.Area().ToString("F2") + " " + c.Circumference().ToString("F2"));
        }
    }
}
