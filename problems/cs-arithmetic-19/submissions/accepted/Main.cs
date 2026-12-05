using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        double n = double.Parse(Console.ReadLine()), x = n;
        int steps = 0;
        if (n > 0)
        {
            while (true)
            {
                double next = (x + n / x) / 2;
                steps++;
                if (Math.Abs(next - x) < 1e-12)
                {
                    x = next;
                    break;
                }
                x = next;
            }
        }
        Console.WriteLine(x.ToString("F6") + " " + steps);
    }
}
