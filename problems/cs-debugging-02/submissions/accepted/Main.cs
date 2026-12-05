using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int x = int.Parse(Console.ReadLine());
        if (x == 0) Console.WriteLine("zero");
        else if (x > 0) Console.WriteLine("positive");
        else Console.WriteLine("negative");
    }
}
