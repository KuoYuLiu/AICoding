using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        int[] data = { 10, 20, 30, 40, 50 };
        int q = int.Parse(Console.ReadLine());
        for (int k = 0; k < q; k++) {
            string[] p = Console.ReadLine().Split();
            try {
                if (p[0] == "div") Console.WriteLine(int.Parse(p[1]) / int.Parse(p[2]));
                else if (p[0] == "get") Console.WriteLine(data[int.Parse(p[1])]);
                else Console.WriteLine(int.Parse(p[1]));
            } catch (DivideByZeroException) {
                Console.WriteLine("divide by zero");
            } catch (IndexOutOfRangeException) {
                Console.WriteLine("bad index");
            } catch (FormatException) {
                Console.WriteLine("bad number");
            }
        }
    }
}
