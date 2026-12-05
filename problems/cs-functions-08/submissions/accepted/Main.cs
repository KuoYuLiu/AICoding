using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static double bmi(double kg, double m) {
        return kg / (m * m);
    }

    static string level(double b) {
        if (b < 18.5) return "under";
        if (b < 24) return "normal";
        if (b < 27) return "over";
        return "obese";
    }

    static void Main()
    {
        double[] p = Console.ReadLine().Split().Select(double.Parse).ToArray();
        double b = bmi(p[1], p[0] / 100);
        Console.WriteLine(b.ToString("F1") + " " + level(b));
    }
}
