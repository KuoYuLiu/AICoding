using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        string w = Console.ReadLine().Trim();
        Console.WriteLine("He said \"" + w + "\"");
        Console.WriteLine("C:\\Users\\" + w);
        Console.WriteLine(w + "\tend");
    }
}
