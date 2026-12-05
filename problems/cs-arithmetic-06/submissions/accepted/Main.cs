using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int n = int.Parse(Console.ReadLine());
        int h = n / 100, t = n / 10 % 10, o = n % 10;
        Console.WriteLine($"{h} {t} {o} {h + t + o}");
        Console.WriteLine(o * 100 + t * 10 + h);
    }
}
