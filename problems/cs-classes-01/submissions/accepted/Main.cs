using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    class Rectangle {
        public long Width, Height;

        public Rectangle(long width, long height) {
            Width = width;
            Height = height;
        }

        public long Area() {
            return Width * Height;
        }

        public long Perimeter() {
            return 2 * (Width + Height);
        }
    }

    static void Main()
    {
        int n = int.Parse(Console.ReadLine());
        for (int i = 0; i < n; i++) {
            long[] p = Console.ReadLine().Split().Select(long.Parse).ToArray();
            var r = new Rectangle(p[0], p[1]);
            Console.WriteLine(r.Area() + " " + r.Perimeter());
        }
    }
}
