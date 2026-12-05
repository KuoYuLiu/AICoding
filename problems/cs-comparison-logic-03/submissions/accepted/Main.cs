using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int d = int.Parse(Console.ReadLine());
        Console.WriteLine(d == 6 || d == 7 ? "weekend" : "weekday");
    }
}
