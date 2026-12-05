using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        double[] p = Console.ReadLine().Split().Select(s => double.Parse(s, System.Globalization.CultureInfo.InvariantCulture)).ToArray();
        Console.WriteLine(Math.Abs(p[0] + p[1] - p[2]) < 1e-9 ? "equal" : "not equal");
    }
}
