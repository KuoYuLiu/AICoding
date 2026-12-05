using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int n = int.Parse(Console.ReadLine());
        Console.WriteLine("Name      Avg  Grade");
        for (int i = 0; i < n; i++)
        {
            string[] p = Console.ReadLine().Split();
            int a = int.Parse(p[1]), b = int.Parse(p[2]), c = int.Parse(p[3]);
            double avg = (a + b + c) / 3.0;
            char g = avg >= 90 ? 'A' : avg >= 80 ? 'B' : avg >= 70 ? 'C' : 'F';
            Console.WriteLine(p[0].PadRight(10) + avg.ToString("F1").PadLeft(5) + " " + g);
        }
    }
}
