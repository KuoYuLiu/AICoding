using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        char c = Console.ReadLine()[0];
        if (c >= 'a' && c <= 'z') c = (char)(c - 'a' + 'A');
        else if (c >= 'A' && c <= 'Z') c = (char)(c - 'A' + 'a');
        Console.WriteLine(c);
    }
}
