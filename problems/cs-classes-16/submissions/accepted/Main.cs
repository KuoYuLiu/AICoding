using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    class Thermostat {
        private int temp = 20;

        public int Temperature {
            get { return temp; }
        }

        public bool Set(int t) {
            if (t < 10 || t > 30) return false;
            temp = t;
            return true;
        }

        public bool Up() {
            return Set(temp + 1);
        }

        public bool Down() {
            return Set(temp - 1);
        }
    }

    static void Main()
    {
        var th = new Thermostat();
        int q = int.Parse(Console.ReadLine());
        for (int i = 0; i < q; i++) {
            string[] p = Console.ReadLine().Split();
            bool ok = true;
            if (p[0] == "set") ok = th.Set(int.Parse(p[1]));
            else if (p[0] == "up") ok = th.Up();
            else if (p[0] == "down") ok = th.Down();
            else Console.WriteLine(th.Temperature);
            if (!ok) Console.WriteLine("rejected");
        }
    }
}
