using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int q = int.Parse(Console.ReadLine());
        for (int i = 0; i < q; i++)
        {
            string[] p = Console.ReadLine().Split();
            long a = long.Parse(p[0]), b = long.Parse(p[2]);
            switch (p[1])
            {
                case "+": Console.WriteLine(a + b); break;
                case "-": Console.WriteLine(a - b); break;
                case "*": Console.WriteLine(a * b); break;
                case "/":
                case "%":
                    if (b == 0) Console.WriteLine("error");
                    else Console.WriteLine(p[1] == "/" ? a / b : a % b);
                    break;
                default: Console.WriteLine("unknown"); break;
            }
        }
    }
}
