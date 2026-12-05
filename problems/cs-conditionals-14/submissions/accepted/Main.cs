using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int q = int.Parse(Console.ReadLine());
        for (int i = 0; i < q; i++)
        {
            double[] p = Console.ReadLine().Split().Select(double.Parse).ToArray();
            double h = p[0], w = p[1];
            if (p[2] < 18)
            {
                Console.WriteLine("ask a doctor");
                continue;
            }
            double bmi = w / (h / 100 * h / 100);
            Console.WriteLine(bmi.ToString("F1"));
            if (bmi < 18.5) Console.WriteLine("underweight");
            else if (bmi < 24) Console.WriteLine("normal");
            else if (bmi < 27) Console.WriteLine("overweight");
            else Console.WriteLine("obese");
        }
    }
}
