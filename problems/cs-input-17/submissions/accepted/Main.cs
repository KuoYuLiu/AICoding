using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        var vars = new Dictionary<string, long>();
        string line;
        while ((line = Console.ReadLine()) != "quit")
        {
            string[] p = line.Split();
            if (p[0] == "set") vars[p[1]] = long.Parse(p[2]);
            else if (p[0] == "add") vars[p[1]] = (vars.ContainsKey(p[1]) ? vars[p[1]] : 0) + long.Parse(p[2]);
            else Console.WriteLine(vars.ContainsKey(p[1]) ? vars[p[1]].ToString() : "undefined");
        }
    }
}
