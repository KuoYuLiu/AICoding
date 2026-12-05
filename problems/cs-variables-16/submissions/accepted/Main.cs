using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int[] p = Console.ReadLine().Split().Select(int.Parse).ToArray();
        int dist = p[0], night = p[1];
        int bas = 85, extra = 0;
        if (dist > 1250) extra = (dist - 1250 + 199) / 200 * 5;
        int add = night == 1 ? 20 : 0;
        Console.WriteLine($"{bas} {extra} {add} {bas + extra + add}");
    }
}
