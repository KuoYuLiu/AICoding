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
    }

    class Square : Rectangle {
        public Square(long side) : base(side, side) {}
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
        for (int i = 0; i < n; i++) {
            string kind = Next();
            Rectangle r;
            if (kind == "R") r = new Rectangle(NextLong(), NextLong());
            else r = new Square(NextLong());
            Console.WriteLine(r.Area());
        }
    }
}
