using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        string line;
        while ((line = Console.ReadLine()) != null)
        {
            string[] p = line.Split(new[] { ' ' }, StringSplitOptions.RemoveEmptyEntries);
            if (p.Length < 3) continue;
            long a = long.Parse(p[0]), b = long.Parse(p[2]);
            string op = p[1];
            if ((op == "/" || op == "%") && b == 0) Console.WriteLine("error");
            else if (op == "+") Console.WriteLine(a + b);
            else if (op == "-") Console.WriteLine(a - b);
            else if (op == "*") Console.WriteLine(a * b);
            else if (op == "/") Console.WriteLine(a / b);
            else Console.WriteLine(a % b);
        }
    }
}
