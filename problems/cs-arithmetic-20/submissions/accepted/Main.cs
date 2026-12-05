using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        double[] p = Console.ReadLine().Split().Select(double.Parse).ToArray();
        double P = p[0], r = p[1];
        int n = (int)p[2];
        double i = r / 1200, pay = r == 0 ? P / n : P * i * Math.Pow(1 + i, n) / (Math.Pow(1 + i, n) - 1);
        double interest1 = P * i;
        Console.WriteLine(pay.ToString("F2"));
        Console.WriteLine((pay * n - P).ToString("F2"));
        Console.WriteLine(interest1.ToString("F2"));
        Console.WriteLine((pay - interest1).ToString("F2"));
    }
}
