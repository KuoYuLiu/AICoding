using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        long[] gyr = Console.ReadLine().Split().Select(long.Parse).ToArray();
        long g = gyr[0], y = gyr[1], r = gyr[2];
        Console.ReadLine();
        long[] ts = Console.ReadLine().Split().Select(long.Parse).ToArray();
        long cycle = g + y + r;
        foreach (long t in ts)
        {
            long pos = t % cycle;
            string color;
            long left;
            if (pos < g) { color = "GREEN"; left = g - pos; }
            else if (pos < g + y) { color = "YELLOW"; left = g + y - pos; }
            else { color = "RED"; left = cycle - pos; }
            Console.WriteLine(color + " " + left);
        }
    }
}
