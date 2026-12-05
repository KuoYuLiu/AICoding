using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        long[] p = Console.ReadLine().Split().Select(long.Parse).ToArray();
        long a = p[0], b = p[1], c = p[2];
        if (a + b <= c || a + c <= b || b + c <= a)
        {
            Console.WriteLine("invalid");
            return;
        }
        if (a == b && b == c) Console.WriteLine("equilateral");
        else if (a == b || b == c || a == c) Console.WriteLine("isosceles");
        else Console.WriteLine("scalene");
        bool right = a * a + b * b == c * c || a * a + c * c == b * b || b * b + c * c == a * a;
        Console.WriteLine(right ? "right" : "not right");
        double s = (a + b + c) / 2.0;
        Console.WriteLine(Math.Sqrt(s * (s - a) * (s - b) * (s - c)).ToString("F2"));
    }
}
