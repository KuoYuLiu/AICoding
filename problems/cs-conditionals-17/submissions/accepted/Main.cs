using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        long[] brk = { 560000, 1260000, 2520000, 4720000 };
        double[] rate = { 0.05, 0.12, 0.20, 0.30, 0.40 };
        int q = int.Parse(Console.ReadLine());
        for (int k = 0; k < q; k++)
        {
            long net = Math.Max(0, long.Parse(Console.ReadLine()) - 92000 - 124000);
            double tax = 0;
            long prev = 0;
            for (int i = 0; i < 5; i++)
            {
                long top = i < 4 ? brk[i] : net;
                if (net > prev) tax += (Math.Min(net, top) - prev) * rate[i];
                prev = top;
                if (net <= top) break;
            }
            Console.WriteLine(net + " " + (long)Math.Floor(tax + 0.5));
        }
    }
}
