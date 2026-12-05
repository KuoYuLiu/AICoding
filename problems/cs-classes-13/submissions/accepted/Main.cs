using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    class Vec2 {
        public readonly long X, Y;

        public Vec2(long x, long y) {
            X = x;
            Y = y;
        }

        public static Vec2 operator +(Vec2 a, Vec2 b) {
            return new Vec2(a.X + b.X, a.Y + b.Y);
        }

        public static Vec2 operator -(Vec2 a, Vec2 b) {
            return new Vec2(a.X - b.X, a.Y - b.Y);
        }

        public static Vec2 operator *(Vec2 a, long k) {
            return new Vec2(a.X * k, a.Y * k);
        }

        public long Dot(Vec2 o) {
            return X * o.X + Y * o.Y;
        }

        public double Length() {
            return Math.Sqrt((double)(X * X + Y * Y));
        }

        public override string ToString() {
            return "(" + X + ", " + Y + ")";
        }
    }

    static void Main()
    {
        long[] p = Console.ReadLine().Split().Select(long.Parse).ToArray();
        var a = new Vec2(p[0], p[1]);
        var b = new Vec2(p[2], p[3]);
        Console.WriteLine(a + b);
        Console.WriteLine(a - b);
        Console.WriteLine(a * p[4]);
        Console.WriteLine(a.Dot(b));
        Console.WriteLine(a.Length().ToString("F3"));
    }
}
