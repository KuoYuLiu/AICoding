using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int[] p = Console.ReadLine().Split().Select(int.Parse).ToArray();
        double avg = (p[0] + p[1]) / 2.0;
        Console.WriteLine(avg.ToString("F2"));
    }
}
