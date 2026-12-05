using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        Console.ReadLine();
        double[] sum = new double[3];
        int count = 0;
        string line;
        while ((line = Console.ReadLine()) != null)
        {
            if (line.Trim() == "") continue;
            string[] p = line.Trim().Split(',');
            int total = 0;
            for (int k = 0; k < 3; k++)
            {
                int v = int.Parse(p[k + 1]);
                total += v;
                sum[k] += v;
            }
            Console.WriteLine(p[0] + " " + total);
            count++;
        }
        Console.WriteLine(string.Join(" ", sum.Select(s => (s / count).ToString("F2"))));
    }
}
