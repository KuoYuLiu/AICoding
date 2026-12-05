using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static long Cross(long ax, long ay, long bx, long by, long cx, long cy)
    {
        return (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
    }

    static bool OnSeg(long ax, long ay, long bx, long by, long px, long py)
    {
        return Math.Min(ax, bx) <= px && px <= Math.Max(ax, bx) && Math.Min(ay, by) <= py && py <= Math.Max(ay, by);
    }

    static void Main()
    {
        int q = int.Parse(Console.ReadLine());
        for (int i = 0; i < q; i++)
        {
            long[] v = Console.ReadLine().Split().Select(long.Parse).ToArray();
            long d1 = Cross(v[4], v[5], v[6], v[7], v[0], v[1]), d2 = Cross(v[4], v[5], v[6], v[7], v[2], v[3]);
            long d3 = Cross(v[0], v[1], v[2], v[3], v[4], v[5]), d4 = Cross(v[0], v[1], v[2], v[3], v[6], v[7]);
            bool hit = ((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) && ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0));
            hit = hit || (d1 == 0 && OnSeg(v[4], v[5], v[6], v[7], v[0], v[1])) || (d2 == 0 && OnSeg(v[4], v[5], v[6], v[7], v[2], v[3]))
                      || (d3 == 0 && OnSeg(v[0], v[1], v[2], v[3], v[4], v[5])) || (d4 == 0 && OnSeg(v[0], v[1], v[2], v[3], v[6], v[7]));
            Console.WriteLine(hit ? "yes" : "no");
        }
    }
}
