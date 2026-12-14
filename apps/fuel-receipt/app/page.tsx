import { FuelReceipt } from '@fuel/components/FuelReceipt';
import { PlatformFooter } from '@repo/platform-shell/PlatformFooter';
import { PlatformHeader } from '@repo/platform-shell/PlatformHeader';
import styles from '@repo/platform-shell/landing.module.css';

export default function FuelReceiptPage() {
  return (
    <div className={styles.landing}>
      <PlatformHeader toolName="Fuel Receipt" />
      <FuelReceipt />
      <PlatformFooter />
    </div>
  );
}
