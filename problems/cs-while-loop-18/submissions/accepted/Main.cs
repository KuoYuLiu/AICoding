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
            long x = v, d = 2;
            int total = 0, distinct = 0;
            while (d * d <= x)
            {
                if (x % d == 0)
                {
                    distinct++;
                    while (x % d == 0)
                    {
                        x /= d;
                        total++;
                    }
                }
                d++;
            }
            if (x > 1)
            {
                total++;
                distinct++;
            }
            Console.WriteLine(total + " " + distinct);
        }
    }
}
