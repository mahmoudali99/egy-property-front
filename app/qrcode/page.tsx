"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { getWhatsAppQR, QRCodeResponse, baseURLExecute } from "../../services/API";
import styled from "styled-components";
import { theme } from "@/lib/theme";
import { Button } from "@/components/ui/button";
import { RefreshCw, CheckCircle, Smartphone, ArrowLeft } from "lucide-react";
import QRCode from "qrcode";

export default function QRCodePage() {
  const router = useRouter();
  const [qrData, setQrData] = useState<QRCodeResponse | null>(null);
  const [qrImageUrl, setQrImageUrl] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const generateQRImage = async (qrString: string) => {
    try {
      const url = await QRCode.toDataURL(qrString, {
        width: 280,
        margin: 2,
        color: {
          dark: '#000000',
          light: '#FFFFFF'
        }
      });
      setQrImageUrl(url);
    } catch (err) {
      console.error('Error generating QR code image:', err);
      setError("Failed to generate QR code image");
    }
  };

  const fetchQRCode = async () => {
    try {
      setLoading(true);
      setError("");
      setQrImageUrl("");
      baseURLExecute(); // Set base URL
      const response = await getWhatsAppQR();
      setQrData(response);
      
      // If we have a QR code string, generate the image
      if (response.qrCode && response.status === "pending") {
        await generateQRImage(response.qrCode);
      }
    } catch (err) {
      setError("Failed to fetch WhatsApp QR code. Please try again.");
      console.error("QR Code fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQRCode();
  }, []);

  const handleRefresh = () => {
    fetchQRCode();
  };

  const handleBackToHome = () => {
    router.push('/');
  };

  return (
    <PageContainer>
      <QRCard>
        <Header>
          <h1>WhatsApp Connection</h1>
          <p>Connect your WhatsApp account to enable property inquiry messaging</p>
        </Header>

        {loading && (
          <LoadingContainer>
            <RefreshCw className="animate-spin" size={32} />
            <p>Loading WhatsApp status...</p>
          </LoadingContainer>
        )}

        {error && (
          <ErrorMessage>
            <p>{error}</p>
            <Button onClick={handleRefresh} variant="outline" size="sm">
              <RefreshCw size={16} />
              Try Again
            </Button>
          </ErrorMessage>
        )}

        {!loading && !error && qrData && (
          <>
            {qrData.status === "authenticated" ? (
              <SuccessContainer>
                <CheckCircle size={64} color={theme.colors.success} />
                <h2>WhatsApp Connected Successfully!</h2>
                <p>{qrData.message}</p>
                <Button onClick={handleRefresh} variant="outline">
                  <RefreshCw size={16} />
                  Check Status
                </Button>
              </SuccessContainer>
            ) : (
              <QRContainer>
                <div className="qr-header">
                  <Smartphone size={32} />
                  <h2>Scan QR Code</h2>
                  <p>{qrData.message}</p>
                </div>
                
                {qrImageUrl && (
                  <QRCodeDisplay>
                    <img 
                      src={qrImageUrl} 
                      alt="WhatsApp QR Code"
                    />
                  </QRCodeDisplay>
                )}
                
                <Instructions>
                  <h3>How to scan:</h3>
                  <ol>
                    <li>Open WhatsApp on your phone</li>
                    <li>Go to Settings → Linked Devices</li>
                    <li>Tap "Link a Device"</li>
                    <li>Point your camera at this QR code</li>
                  </ol>
                </Instructions>

                <Button onClick={handleRefresh} variant="outline" className="refresh-btn">
                  <RefreshCw size={16} />
                  Refresh QR Code
                </Button>
              </QRContainer>
            )}
          </>
        )}
      </QRCard>
    </PageContainer>
  );
}

const PageContainer = styled.div`
  padding: 2rem;
  background: ${theme.colors.background};
  min-height: 100vh;
`;

const QRCard = styled.div`
  width: 100%;
  max-width: 600px;
  margin: 0 auto;
  background: ${theme.colors.card};
  border: 1px solid ${theme.colors.cardBorder};
  border-radius: ${theme.borderRadius.xl};
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.07), 0 20px 30px -10px rgba(0, 0, 0, 0.1);
  padding: 2.5rem;
`;

const Header = styled.div`
  text-align: center;
  margin-bottom: 2rem;

  h1 {
    font-size: 1.875rem;
    font-weight: 700;
    background: linear-gradient(135deg, ${theme.colors.primary} 0%, ${theme.colors.chart2} 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
    margin-bottom: 0.5rem;
  }

  p {
    color: ${theme.colors.mutedForeground};
    font-size: 0.875rem;
  }
`;

const LoadingContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
  padding: 2rem;
  color: ${theme.colors.mutedForeground};

  .animate-spin {
    animation: spin 1s linear infinite;
  }

  @keyframes spin {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
  }
`;

const ErrorMessage = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
  padding: 1.5rem;
  background-color: ${theme.colors.destructive}10;
  border: 1px solid ${theme.colors.destructive}30;
  border-radius: ${theme.borderRadius.md};
  color: ${theme.colors.destructive};
  text-align: center;
`;

const SuccessContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.5rem;
  padding: 2rem;
  text-align: center;

  h2 {
    font-size: 1.5rem;
    font-weight: 600;
    color: ${theme.colors.success};
    margin: 0;
  }

  p {
    color: ${theme.colors.mutedForeground};
    margin: 0;
  }
`;

const QRContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.5rem;

  .qr-header {
    text-align: center;
    
    h2 {
      font-size: 1.5rem;
      font-weight: 600;
      color: ${theme.colors.foreground};
      margin: 0.5rem 0;
    }

    p {
      color: ${theme.colors.mutedForeground};
      margin: 0;
    }
  }

  .refresh-btn {
    margin-top: 1rem;
  }
`;

const QRCodeDisplay = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 1.5rem;
  background: white;
  border-radius: ${theme.borderRadius.lg};
  border: 2px solid ${theme.colors.border};
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);

  img {
    max-width: 280px;
    max-height: 280px;
    width: 100%;
    height: auto;
  }
`;

const Instructions = styled.div`
  background: ${theme.colors.muted};
  padding: 1.5rem;
  border-radius: ${theme.borderRadius.md};
  width: 100%;

  h3 {
    font-size: 1rem;
    font-weight: 600;
    color: ${theme.colors.foreground};
    margin: 0 0 1rem 0;
  }

  ol {
    margin: 0;
    padding-left: 1.25rem;
    color: ${theme.colors.mutedForeground};
    font-size: 0.875rem;
    line-height: 1.5;

    li {
      margin-bottom: 0.5rem;
    }
  }
`;

const BackButton = styled.button`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1rem;
  background: transparent;
  border: 1px solid ${theme.colors.border};
  border-radius: ${theme.borderRadius.md};
  color: ${theme.colors.mutedForeground};
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  margin-bottom: 1.5rem;

  &:hover {
    background: ${theme.colors.muted};
    color: ${theme.colors.foreground};
    border-color: ${theme.colors.primary};
  }

  &:active {
    transform: translateY(1px);
  }
`;