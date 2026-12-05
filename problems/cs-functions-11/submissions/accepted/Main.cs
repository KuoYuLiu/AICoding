using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static bool isLeap(int y) {
        return (y % 4 == 0 && y % 100 != 0) || y % 400 == 0;
    }

    static int dayOfYear(int y, int m, int d) {
        int[] days = { 31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31 };
        int n = d;
        for (int i = 0; i < m - 1; i++) n += days[i];
        if (m > 2 && isLeap(y)) n++;
        return n;
    }

    static int weekday(int y, int m, int d) {
        long total = 0;
        for (int yy = 2000; yy < y; yy++) total += isLeap(yy) ? 366 : 365;
        total += dayOfYear(y, m, d) - 1;
        return (int)((6 + total) % 7);
    }

    static void Main()
    {
        int[] p = Console.ReadLine().Split().Select(int.Parse).ToArray();
        Console.WriteLine(dayOfYear(p[0], p[1], p[2]) + " " + weekday(p[0], p[1], p[2]));
    }
}
