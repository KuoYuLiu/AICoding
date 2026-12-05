using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        Console.ReadLine();
        foreach (long m in Console.ReadLine().Split().Select(long.Parse))
        {
            long fee = m / 1440 * 300, rest = m % 1440;
            if (m < 1440)
            {
                if (rest > 30) fee = Math.Min(300, (rest + 59) / 60 * 40);
            }
            else if (rest > 0) fee += Math.Min(300, (rest + 59) / 60 * 40);
            Console.WriteLine(fee);
        }
    }
}
