using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void countdown(int n) {
        if (n == 0) {
            Console.WriteLine("Liftoff!");
            return;
        }
        Console.WriteLine(n);
        countdown(n - 1);
    }

    static void Main()
    {
        countdown(int.Parse(Console.ReadLine()));
    }
}
