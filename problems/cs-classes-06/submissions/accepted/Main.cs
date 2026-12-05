using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    class Point {
        public double X, Y;

        public Point() : this(0, 0) {
        }

        public Point(double x, double y) {
            X = x;
            Y = y;
        }

        public double DistanceTo(Point o) {
            return Math.Sqrt((X - o.X) * (X - o.X) + (Y - o.Y) * (Y - o.Y));
        }

        public Point Midpoint(Point o) {
            return new Point((X + o.X) / 2, (Y + o.Y) / 2);
        }
    }

    static void Main()
    {
        int q = int.Parse(Console.ReadLine());
        for (int i = 0; i < q; i++) {
            string[] p = Console.ReadLine().Split();
            Point a, b;
            if (p[0] == "pair") {
                a = new Point(int.Parse(p[1]), int.Parse(p[2]));
                b = new Point(int.Parse(p[3]), int.Parse(p[4]));
            } else {
                a = new Point();
                b = new Point(int.Parse(p[1]), int.Parse(p[2]));
            }
            Point m = a.Midpoint(b);
            Console.WriteLine(a.DistanceTo(b).ToString("F3") + " " + m.X.ToString("F1") + " " + m.Y.ToString("F1"));
        }
    }
}
