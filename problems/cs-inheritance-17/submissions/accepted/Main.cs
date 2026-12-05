using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    abstract class Shape {
        public string Name;

        public Shape(string name) {
            Name = name;
        }

        public abstract bool Contains(long x, long y);
    }

    class Rect : Shape {
        long x1, y1, x2, y2;

        public Rect(string name, long a, long b, long c, long d) : base(name) {
            x1 = Math.Min(a, c);
            y1 = Math.Min(b, d);
            x2 = Math.Max(a, c);
            y2 = Math.Max(b, d);
        }

        public override bool Contains(long x, long y) {
            return x1 <= x && x <= x2 && y1 <= y && y <= y2;
        }
    }

    class Circle : Shape {
        long cx, cy, r;

        public Circle(string name, long cx, long cy, long r) : base(name) {
            this.cx = cx;
            this.cy = cy;
            this.r = r;
        }

        public override bool Contains(long x, long y) {
            long dx = x - cx, dy = y - cy;
            return dx * dx + dy * dy <= r * r;
        }
    }

    class Triangle : Shape {
        long[] xs = new long[3], ys = new long[3];

        public Triangle(string name, long[] p) : base(name) {
            for (int i = 0; i < 3; i++) {
                xs[i] = p[2 * i];
                ys[i] = p[2 * i + 1];
            }
        }

        static long Cross(long ax, long ay, long bx, long by, long px, long py) {
            return (bx - ax) * (py - ay) - (by - ay) * (px - ax);
        }

        public override bool Contains(long x, long y) {
            bool neg = false, pos = false;
            for (int i = 0; i < 3; i++) {
                int j = (i + 1) % 3;
                long c = Cross(xs[i], ys[i], xs[j], ys[j], x, y);
                if (c < 0) neg = true;
                if (c > 0) pos = true;
            }
            return !(neg && pos);
        }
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
            string kind = Next(), name = Next();
            if (kind == "R") {
                long a = NextLong(), b = NextLong(), c = NextLong(), d = NextLong();
                shapes.Add(new Rect(name, a, b, c, d));
            } else if (kind == "C") {
                long cx = NextLong(), cy = NextLong(), r = NextLong();
                shapes.Add(new Circle(name, cx, cy, r));
            } else {
                var p = new long[6];
                for (int k = 0; k < 6; k++) p[k] = NextLong();
                shapes.Add(new Triangle(name, p));
            }
        }
        int q = NextInt();
        for (int i = 0; i < q; i++) {
            long x = NextLong(), y = NextLong();
            var hits = shapes.Where(s => s.Contains(x, y)).Select(s => s.Name).ToList();
            Console.WriteLine(hits.Count == 0 ? "none" : string.Join(" ", hits));
        }
    }
}
