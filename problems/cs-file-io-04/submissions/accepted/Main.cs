using System;
using System.Collections.Generic;
using System.Linq;
using System.IO;

class Program
{
    static void Main()
    {
        string name = Console.ReadLine().Trim();
        if (name == "make") File.WriteAllText(name, "made\n");
        if (!File.Exists(name)) Console.WriteLine("cannot open " + name);
        else Console.WriteLine(File.ReadAllLines(name)[0]);
    }
}
