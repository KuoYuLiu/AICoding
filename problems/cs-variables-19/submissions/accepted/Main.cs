using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int[] wq = Console.ReadLine().Split().Select(int.Parse).ToArray();
        int w = wq[0], q = wq[1], floor = 1, load = 0, moved = 0;
        for (int i = 0; i < q; i++)
        {
            string[] p = Console.ReadLine().Split();
            int x = int.Parse(p[1]);
            if (p[0] == "in")
            {
                if (load + x > w) Console.WriteLine("overweight");
                else load += x;
            }
            else if (p[0] == "out") load -= x;
            else
            {
                moved += Math.Abs(x - floor);
                floor = x;
            }
        }
        Console.WriteLine($"{floor} {load} {moved}");
    }
}
