using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static int digitSum(long n) {
        if (n == 0) return 0;
        return (int)(n % 10) + digitSum(n / 10);
    }

    static int digitRoot(long n) {
        if (n < 10) return (int)n;
        return digitRoot(digitSum(n));
    }

    static void Main()
    {
        long n = long.Parse(Console.ReadLine());
        Console.WriteLine(digitSum(n));
        Console.WriteLine(digitRoot(n));
    }
}
