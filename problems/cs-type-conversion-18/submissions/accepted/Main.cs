using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static bool IsLeap(int y)
    {
        return (y % 4 == 0 && y % 100 != 0) || y % 400 == 0;
    }

    static void Main()
    {
        long t = long.Parse(Console.ReadLine());
        long days = t / 86400, rest = t % 86400;
        int year = 1970;
        while (days >= (IsLeap(year) ? 366 : 365))
        {
            days -= IsLeap(year) ? 366 : 365;
            year++;
        }
        int[] md = { 31, IsLeap(year) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31 };
        int month = 0;
        while (days >= md[month]) days -= md[month++];
        Console.WriteLine($"{year}-{month + 1:D2}-{days + 1:D2} {rest / 3600:D2}:{rest / 60 % 60:D2}:{rest % 60:D2}");
    }
}
