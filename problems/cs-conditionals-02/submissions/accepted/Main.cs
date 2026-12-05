using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int x = int.Parse(Console.ReadLine());
        if (x > 0) Console.WriteLine("positive");
        else if (x < 0) Console.WriteLine("negative");
        else Console.WriteLine("zero");
    }
}
