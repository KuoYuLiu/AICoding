using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        Console.ReadLine();
        foreach (long v in Console.ReadLine().Split().Select(long.Parse))
        {
            long x = v;
            int steps = 0;
            while (x != 1 && x != 4)
            {
                long s = 0;
                while (x > 0)
                {
                    s += (x % 10) * (x % 10);
                    x /= 10;
                }
                x = s;
                steps++;
            }
            Console.WriteLine((x == 1 ? "happy " : "unhappy ") + steps);
        }
    }
}
