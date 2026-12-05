using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    abstract class Shape {
        public abstract string Name();
        public abstract double Area();
    }

    class Rect : Shape {
        double w, h;
        public Rect(double w, double h) { this.w = w; this.h = h; }
        public override string Name() { return "Rect"; }
        public override double Area() { return w * h; }
    }

    class Square : Shape {
        double s;
        public Square(double s) { this.s = s; }
        public override string Name() { return "Square"; }
        public override double Area() { return s * s; }
    }

    class Triangle : Shape {
        double b, h;
        public Triangle(double b, double h) { this.b = b; this.h = h; }
        public override string Name() { return "Triangle"; }
        public override double Area() { return b * h / 2; }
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
        var shapes = new List<Shape>();
        for (int i = 0; i < n; i++) {
            string kind = Next();
            if (kind == "R") shapes.Add(new Rect(NextInt(), NextInt()));
            else if (kind == "S") shapes.Add(new Square(NextInt()));
            else shapes.Add(new Triangle(NextInt(), NextInt()));
        }
        double total = 0;
        foreach (Shape s in shapes) {
            Console.WriteLine(s.Name() + " " + s.Area().ToString("F1"));
            total += s.Area();
        }
        Console.WriteLine("total " + total.ToString("F1"));
    }
}
