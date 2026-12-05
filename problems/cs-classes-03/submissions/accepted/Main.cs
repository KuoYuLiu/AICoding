using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    class Counter {
        private int value = 0;

        public void Increment() {
            value++;
        }

        public void Decrement() {
            if (value > 0) value--;
        }

        public void Reset() {
            value = 0;
        }

        public int GetValue() {
            return value;
        }
    }

    static void Main()
    {
        var c = new Counter();
        int q = int.Parse(Console.ReadLine());
        for (int i = 0; i < q; i++) {
            string cmd = Console.ReadLine().Trim();
            if (cmd == "inc") c.Increment();
            else if (cmd == "dec") c.Decrement();
            else if (cmd == "reset") c.Reset();
            else Console.WriteLine(c.GetValue());
        }
    }
}
