using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    abstract class Shape {
        public string Label;

        public Shape(string label) {
            Label = label;
        }

        public abstract double Area();
    }

    class Rect : Shape {
        double w, h;
        public Rect(string label, double w, double h) : base(label) { this.w = w; this.h = h; }
        public override double Area() { return w * h; }
    }

    class Square : Shape {
        double s;
        public Square(string label, double s) : base(label) { this.s = s; }
        public override double Area() { return s * s; }
    }

    class Triangle : Shape {
        double b, h;
        public Triangle(string label, double b, double h) : base(label) { this.b = b; this.h = h; }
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
            string kind = Next(), label = Next();
            if (kind == "R") shapes.Add(new Rect(label, NextInt(), NextInt()));
            else if (kind == "S") shapes.Add(new Square(label, NextInt()));
            else shapes.Add(new Triangle(label, NextInt(), NextInt()));
        }
        // OrderBy is a stable sort; List.Sort is not.
        foreach (Shape s in shapes.OrderBy(x => x.Area())) {
            Console.WriteLine(s.Label + " " + s.Area().ToString("F1"));
        }
    }
}
