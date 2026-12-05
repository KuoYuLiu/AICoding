using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        long[] u = Console.ReadLine().Split().Select(long.Parse).ToArray();
        long[] v = Console.ReadLine().Split().Select(long.Parse).ToArray();
        Console.WriteLine($"{u[0] + v[0]} {u[1] + v[1]} {u[2] + v[2]}");
        long dot = u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
        Console.WriteLine(dot);
        Console.WriteLine($"{u[1] * v[2] - u[2] * v[1]} {u[2] * v[0] - u[0] * v[2]} {u[0] * v[1] - u[1] * v[0]}");
        double lu = Math.Sqrt(u[0] * u[0] + u[1] * u[1] + u[2] * u[2]), lv = Math.Sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]);
        if (lu == 0 || lv == 0) Console.WriteLine("undefined");
        else
        {
            double c = Math.Max(-1.0, Math.Min(1.0, dot / (lu * lv)));
            Console.WriteLine((Math.Acos(c) * 180 / Math.PI).ToString("F2"));
        }
    }
}
